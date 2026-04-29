package GroupB;

import robocode.*;
import java.awt.*;
import java.util.Random;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;

public class AtlasBot extends AdvancedRobot {
    // Constants for behavior thresholds
    private static final double WALL_MARGIN = 150;
    private static final double DANGER_DISTANCE = 150;
    private static final double LOW_ENERGY_THRESHOLD = 30;
    
    // Core components
    private Random random = new Random();
    private String targetEnemy = null;
    private double enemyEnergy = 100;
    private double lastEnemyVelocity = 0;
    private double lastEnemyHeading = 0;
    private boolean toggleDirection = false; // Vladyslav Hordiienko - implementing oscillating movement since it works well against predictive targeting
    private ClusterManager clusterManager = new ClusterManager(3);  // Oluwaseyi Adeyemo
    private static final int CLUSTER_INTERVAL = 10;               // Cluster update frequency
    private HashMap<String, EnemyData> enemyMap = new HashMap<>();
    private HashMap<Double, Double> bulletDodgeAngles = new HashMap<>(); // Anar Chinbat
    private int radarDirection = 1; // Anar Chinbat
    private HashMap<Double, Long> bulletShadows = new HashMap<>(); // Manuel Mock
    private boolean isLowEnergy = false; // Manuel Mock

    // Enemy tracking data structure
    class EnemyData {
        // Anar Chinbat - Enemy tracking data structure
        double energy;
        double distance;
        double bearing;
        double velocity;
        double heading;
        long lastSeen;
    }

    // Oluwaseyi Adeyemo - Initialized EnemySnapshot
    private final LinkedList<EnemySnapshot> snapshotHistory = new LinkedList<>();

    // Main robot loop
    public void run() {
        // Initial setup
        setAdjustRadarForRobotTurn(true);
        setAdjustGunForRobotTurn(true);
        setColors(Color.red, Color.blue, Color.green);
        setTurnRadarRight(Double.POSITIVE_INFINITY); // Keeps radar spinning

        // Main behavior loop
        while (true) {
            checkEnergyLevel();
            radarDirection *= -1;

            try {
                // Cluster update - Oluwaseyi Adeyemo
                if (getTime() % CLUSTER_INTERVAL == 0 && !snapshotHistory.isEmpty()) {
                    clusterManager.cluster(new ArrayList<>(snapshotHistory));
                    snapshotHistory.clear();
                }

                // Movement logic
                handleMovement(); // Consolidated movement logic

                // Targeting
                if (targetEnemy != null && enemyMap.containsKey(targetEnemy)) {
                    Cluster targetCluster = clusterManager.getBestCluster();
                    if (targetCluster != null) {
                        clusterAim(targetCluster);
                    } else {
                        EnemyData target = enemyMap.get(targetEnemy);
                        if (target != null) {
                            predictiveAim(target);
                        }
                    }
                } else {
                    setTurnRadarRight(360);
                }

                execute();
            } catch (Exception e) {
                out.println("Error in main loop: " + e);
                setAhead(0);
            }
        }
    }

    // Scanned robot event handler
    public void onScannedRobot(ScannedRobotEvent e) {
        // Enemy scanning and tracking
        EnemyData data = new EnemyData();
        data.energy = e.getEnergy();
        data.distance = e.getDistance();
        data.bearing = e.getBearing();
        data.velocity = e.getVelocity();
        data.heading = e.getHeading();
        data.lastSeen = getTime();
        enemyMap.put(e.getName(), data);

        lastEnemyVelocity = e.getVelocity();
        lastEnemyHeading = e.getHeading();

        prioritizeHighEnergyTarget(e);
        meleeCombat(e); // Anar Chinbat

        // ANAR CHINBAT - Integrated shooting systems
        directFire(e);
        bulletSpreadPattern(e);
        checkForKillshot(e);

        // Choose aiming method
        if(bulletShadows.size() > 3) {
            antiDodgeAim(enemyMap.get(e.getName()));
        } else {
            predictiveAim(enemyMap.get(e.getName()));
        }

        // Fire with optimal power
        double power = Math.min(
                calculateFirePower(e.getDistance()),
                movementBasedPower(e)
        );

        if(getGunHeat() == 0) {
            setFire(power);
            trackBulletShadows(getGunHeading(), power);
        }

        // Oluwaseyi Adeyemo - Immediate avoidance for any close robot
        if (e.getDistance() < 150) {
            avoidRobot(e);
        }

        if (e.getName().equals(targetEnemy)) {
            aimAndFire(e);
        }

        // Radar Locking - Oluwaseyi Adeyemo - Integrated the EnemySnapshot system
        double radarTurn = normalizeBearing(getHeading() + e.getBearing() - getRadarHeading());
        setTurnRadarRight(radarTurn * 1.5);

        double absBearing = getHeadingRadians() + e.getBearingRadians();
        snapshotHistory.add(new EnemySnapshot(
                e.getVelocity(),
                e.getDistance(),
                normalizeBearing(e.getHeading() - lastEnemyHeading),
                getX() + Math.sin(absBearing) * e.getDistance(),
                getY() + Math.cos(absBearing) * e.getDistance(),
                getTime()
        ));

        if (snapshotHistory.size() > 100) {
            snapshotHistory.removeFirst();
        }
    }

    // Vladyslav Hordiienko - The oscillateMovement() function backtracks the direction of robot travel
    private void oscillateMovement() {
        double direction = toggleDirection ? 1 : -1;
        toggleDirection = !toggleDirection;

        setTurnRight(60 * direction);
        setAhead(120 + random.nextDouble() * 30);
    }

    // Method to aim and fire at the target with predictive aiming
    private void aimAndFire(ScannedRobotEvent e) {
        double enemyBearing = e.getBearing();
        double enemyDistance = e.getDistance();
        double absoluteBearing = getHeading() + enemyBearing;

        // Improved prediction
        double predictionTime = enemyDistance / (20 - 3 * calculateFirePower(enemyDistance));
        double predictedX = getX() + Math.sin(Math.toRadians(absoluteBearing)) * enemyDistance;
        double predictedY = getY() + Math.cos(Math.toRadians(absoluteBearing)) * enemyDistance;
        predictedX += Math.sin(Math.toRadians(lastEnemyHeading)) * lastEnemyVelocity * predictionTime;
        predictedY += Math.cos(Math.toRadians(lastEnemyHeading)) * lastEnemyVelocity * predictionTime;

        // Vladyslav Hordiienko - clamp predictions to battlefield bounds
        predictedX = Math.max(18, Math.min(getBattleFieldWidth() - 18, predictedX));
        predictedY = Math.max(18, Math.min(getBattleFieldHeight() - 18, predictedY));

        double angleToEnemy = Math.toDegrees(Math.atan2(predictedX - getX(), predictedY - getY()));
        double gunTurn = normalizeBearing(angleToEnemy - getGunHeading());
        setTurnGunRight(gunTurn);

        if (Math.abs(gunTurn) < 10 && getGunHeat() == 0) {
            double firePower = calculateFirePower(enemyDistance);
            if (getEnergy() > firePower + 0.1) {
                setFire(firePower);
                if (firePower > 1.5) {
                    setTurnRight(normalizeBearing(e.getBearing() + 90));
                }
            }
        }
    }

    // Oluwaseyi Adeyemo - Dynamic clustering system
    private void clusterAim(Cluster targetCluster) {
        if (targetCluster == null) return;

        EnemySnapshot centroid = targetCluster.getCentroid();
        double dx = centroid.getX() - getX();
        double dy = centroid.getY() - getY();
        double angle = Math.toDegrees(Math.atan2(dx, dy));
        double turnGun = normalizeBearing(angle - getGunHeading());

        setTurnGunRight(turnGun);

        if (Math.abs(turnGun) < 10 && getGunHeat() == 0) {
            double firePower = calculateFirePower(centroid.getDistance());
            if (getEnergy() > firePower + 0.1) {
                setFire(firePower);
            }
        }
    }

    // Energy-based fire power calculation
    private double calculateFirePower(double distance) {
        checkLowEnergy();
        if (isLowEnergy) {
            return Math.min(1.0, 200 / distance);
        }

        // Vladyslav Hordiienko - computes bullet firing power according to distance
        double power = Math.min(3.0, Math.max(1.5, 500 / distance));

        // Adjust based on number of enemies
        if (getOthers() > 10) {
            power = Math.min(2.0, power);
        }

        return power;
    }

    // Manuel Mock method to check energy level
    private void checkLowEnergy() {
        if (getEnergy() < LOW_ENERGY_THRESHOLD) {
            isLowEnergy = true;
        } else {
            isLowEnergy = false;
        }
    }

    // Movement strategy methods
    private void handleMovement() {
        if (nearWall()) {
            avoidWall();
        } else if (getOthers() > 10) {
            avoidCrowdedAreas();
        } else if (shouldFlee()) {
            evasiveManeuvers();
        } else if (getOthers() <= 3) {
            attackEnemies();
        } else {
            chaseAndFlee();
        }
        adjustSpeed();
    }

    // Manuel Mock danger condition
    private boolean shouldFlee() {
        return getEnergy() < 30 && getOthers() > 3;
    }

    // Vladyslav Hordiienko - method that decides whether to chase or flee
    private void chaseAndFlee() {
        if (!shouldFlee()) {
            setTurnRight(45 + random.nextDouble() * 90);
            setAhead(100 + random.nextDouble() * 50);
        } else {
            randomZigzagMovement();
        }
    }

    // Vladyslav Hordiienko - random zigzag movement
    private void randomZigzagMovement() {
        double turnDirection = random.nextDouble() > 0.5 ? 1 : -1;
        double turnAmount = 30 + random.nextDouble() * 30;
        setTurnRight(turnAmount * turnDirection);
        setAhead(150 + random.nextDouble() * 50);
    }

    // Event handlers
    public void onHitRobot(HitRobotEvent e) {
        oscillateMovement();  // Vladyslav Hordiienko - alter direction when hit
        if (e.isMyFault()) {
            double bearing = e.getBearing();
            if (Math.abs(bearing) < 90) {
                setBack(150);
                setTurnRight(bearing + 90 + random.nextDouble() * 60 - 30);
            } else {
                setAhead(150);
                setTurnRight(bearing + 90 + random.nextDouble() * 60 - 30);
            }
        }
    }

    public void onRobotDeath(RobotDeathEvent e) {
        enemyMap.remove(e.getName());
        if (e.getName().equals(targetEnemy)) {
            targetEnemy = null;
        }
    }

    public void onBulletHit(BulletHitEvent e) {
        if (e.getBullet().getPower() > 1.5) {
            setTurnRight(90 + random.nextDouble() * 60 - 30);
            setAhead(100);
        }
    }

    // ANAR CHINBAT - shooting systems
    private void bulletSpreadPattern(ScannedRobotEvent e) {
        if(e.getDistance() < 150) {
            for(int i = -2; i <= 2; i++) {
                double offset = i * 5;
                double absBearing = getHeadingRadians() + e.getBearingRadians() +
                        Math.toRadians(offset);
                setTurnGunRightRadians(absBearing - getGunHeadingRadians());
                setFire(1.0);
            }
            setTurnRight(e.getBearing() + 90 + (random.nextDouble() * 60 - 30));
        }
    }

    private void directFire(ScannedRobotEvent e) {
        if(Math.abs(e.getBearing()) < 3) {
            setTurnGunRight(e.getBearing());
            setFire(3.0);
        }
    }

    private void trackBulletShadows(double fireAngle, double power) {
        bulletShadows.put(fireAngle, getTime() + (long)((20 - 3*power)));
    }

    // Helper methods
    private double normalizeBearing(double angle) {
        while (angle > 180) angle -= 360;
        while (angle < -180) angle += 360;
        return angle;
    }

    private boolean nearWall() {
        double margin = Math.max(100, getWidth() * 2);
        return getX() < margin || getX() > getBattleFieldWidth() - margin
                || getY() < margin || getY() > getBattleFieldHeight() - margin;
    }

    // Support classes
    class ClusterManager {
        private int clusters;
        
        public ClusterManager(int clusters) {
            this.clusters = clusters;
        }
        
        public void cluster(List<EnemySnapshot> snapshots) {
            // Clustering implementation would go here
        }
        
        public Cluster getBestCluster() { 
            return new Cluster(); 
        }
    }

    class Cluster {
        private EnemySnapshot centroid;
        
        public EnemySnapshot getCentroid() { 
            return centroid; 
        }
    }

    class EnemySnapshot {
        private double velocity;
        private double distance;
        private double headingChange;
        private double x;
        private double y;
        private long time;
        
        public EnemySnapshot(double velocity, double distance, double headingChange, 
                           double x, double y, long time) {
            this.velocity = velocity;
            this.distance = distance;
            this.headingChange = headingChange;
            this.x = x;
            this.y = y;
            this.time = time;
        }
        
        public double getX() { return x; }
        public double getY() { return y; }
        public double getDistance() { return distance; }
        public double getVelocity() { return velocity; }
        public double getHeadingChange() { return headingChange; }
        public long getTime() { return time; }
    }
}