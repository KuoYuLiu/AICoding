import java.util.*;

public class Main {
    static class Animal {
        String name;

        Animal(String name) {
            this.name = name;
        }

        String kind() { return "animal"; }
        boolean canFly() { return false; }
        String move() { return "walks"; }

        String describe() {
            return name + " is " + kind() + ", " + (canFly() ? "can fly" : "cannot fly") + ", " + move();
        }
    }

    static class Bird extends Animal {
        Bird(String name) { super(name); }
        @Override String kind() { return "bird"; }
        @Override boolean canFly() { return true; }
        @Override String move() { return "flies"; }
    }

    static class Penguin extends Bird {
        Penguin(String name) { super(name); }
        @Override String kind() { return "penguin, a kind of " + super.kind(); }
        @Override boolean canFly() { return false; }
        @Override String move() { return "swims"; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String type = sc.next(), name = sc.next();
            Animal a;
            if (type.equals("bird")) a = new Bird(name);
            else if (type.equals("penguin")) a = new Penguin(name);
            else a = new Animal(name);
            System.out.println(a.describe());
        }
    }
}
