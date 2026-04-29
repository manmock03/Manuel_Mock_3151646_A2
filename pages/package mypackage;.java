package mypackage;

import robocode.*;
import java.awt.Color;

// RoboX - SD1 Group Project Robot
public class RoboX extends Robot {

    // Camilo Arango

    // Main loop: set colors and move in zigzag pattern
    public void run() {
        setBodyColor(Color.GREEN);
        setGunColor(Color.BLACK);
        setRadarColor(Color.YELLOW);

        int direction = 1;
        while (true) {
            ahead(200 * direction);
            turnGunRight(360);  // scan while moving
            turnRight(45);
            ahead(100 * direction);
            turnRight(45);
            direction *= -1; 
        }
    }

 // Escape wall: back off, turn away and move to center
    public void onHitWall(HitWallEvent e) {
        back(50);
        turnRight(180 - Math.abs(e.getBearing()));
        ahead(200);
    }

 // BULLET DODGE
    public void onHitByBullet(HitByBulletEvent e) {
        turnRight(90 - e.getBearing());
        ahead(150);
    }

    // ROBOT COLLISION
    public void onHitRobot(HitRobotEvent e) {
        if (e.isMyFault()) {
            turnRight(10);
        }

        fire(3);
        back(50);
    }

 // combat  Mercy Mba 3169162
    public void onScannedRobot(ScannedRobotEvent e) {

        double absoluteBearing = getHeading() + e.getBearing();
        double gunTurn = absoluteBearing - getGunHeading();
        turnGunRight(normalizeBearing(gunTurn));

   
        if (e.getDistance() < 100) {
            fire(3);
        } else if (e.getDistance() < 250) {
            fire(2);
        } else {
            fire(1);
        }

        if (e.getBearing() > 0) {
            turnRight(45);
            ahead(80);
        } else {
            turnLeft(45);
            ahead(80);
        }
        if (Math.random() > 0.5) {
            turnRight(20);
        } else {
            turnLeft(20);
        }
    }
    
    // Mustapha Temiloluwa 3207837

    public void onBulletHit(BulletHitEvent e) {
    double firePower;

    if (getEnergy() > 50) {
        firePower = 3; 
    } else if (getEnergy() > 20) {
        firePower = 2; 
    } else {
        firePower = 1; 
    }
    turnGunRight(5);

    fire(firePower);
    }
    
    
    double normalizeBearing(double angle) {
        while (angle > 180) angle -= 360;
        while (angle < -180) angle += 360;
        return angle;
    }
}