import java.util.*;

public class Main {
    static abstract class Vehicle {
        String plate;

        Vehicle(String plate) {
            this.plate = plate;
        }

        abstract int fee(int hours);
    }

    static class Car extends Vehicle {
        Car(String plate) { super(plate); }
        int fee(int hours) { return 30 * (hours - 1); }
    }

    static class Motorcycle extends Vehicle {
        Motorcycle(String plate) { super(plate); }
        int fee(int hours) { return Math.min(100, 10 * hours); }
    }

    static class Truck extends Vehicle {
        Truck(String plate) { super(plate); }
        int fee(int hours) { return Math.max(100, 50 * hours); }
    }

    static class ElectricCar extends Car {
        ElectricCar(String plate) { super(plate); }
        @Override int fee(int hours) { return super.fee(hours) / 2; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long total = 0;
        int best = -1;
        String bestPlate = "";
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), plate = sc.next();
            int hours = sc.nextInt();
            Vehicle v;
            if (kind.equals("car")) v = new Car(plate);
            else if (kind.equals("motorcycle")) v = new Motorcycle(plate);
            else if (kind.equals("truck")) v = new Truck(plate);
            else v = new ElectricCar(plate);
            int fee = v.fee(hours);
            System.out.println(v.plate + " " + fee);
            total += fee;
            if (fee > best) {
                best = fee;
                bestPlate = v.plate;
            }
        }
        System.out.println("total " + total);
        System.out.println("max " + bestPlate);
    }
}
