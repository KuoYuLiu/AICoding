import java.util.*;

public class Main {
    static class Vehicle {
        String brand;
        int wheels;

        Vehicle(String brand, int wheels) {
            this.brand = brand;
            this.wheels = wheels;
        }

        String describe() {
            return brand + ": " + wheels + " wheels";
        }
    }

    static class Car extends Vehicle {
        Car(String brand) { super(brand, 4); }
    }

    static class Bike extends Vehicle {
        Bike(String brand) { super(brand, 2); }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), total = 0;
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), brand = sc.next();
            Vehicle v = kind.equals("car") ? new Car(brand) : new Bike(brand);
            System.out.println(v.describe());
            total += v.wheels;
        }
        System.out.println("total " + total);
    }
}
