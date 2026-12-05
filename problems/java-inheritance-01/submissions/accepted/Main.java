import java.util.*;

public class Main {
    static class Animal {
        String name;

        Animal(String name) {
            this.name = name;
        }

        String sound() {
            return "...";
        }
    }

    static class Dog extends Animal {
        Dog(String name) { super(name); }
        @Override String sound() { return "woof"; }
    }

    static class Cat extends Animal {
        Cat(String name) { super(name); }
        @Override String sound() { return "meow"; }
    }

    static class Cow extends Animal {
        Cow(String name) { super(name); }
        @Override String sound() { return "moo"; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), name = sc.next();
            Animal a;
            if (kind.equals("dog")) a = new Dog(name);
            else if (kind.equals("cat")) a = new Cat(name);
            else a = new Cow(name);
            System.out.println(a.name + " says " + a.sound());
        }
    }
}
