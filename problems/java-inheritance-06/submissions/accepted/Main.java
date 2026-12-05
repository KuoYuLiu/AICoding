import java.util.*;

public class Main {
    static class Employee {
        String name;
        long base;

        Employee(String name, long base) {
            this.name = name;
            this.base = base;
        }

        long salary() {
            return base;
        }
    }

    static class Manager extends Employee {
        long bonus;

        Manager(String name, long base, long bonus) {
            super(name, base);
            this.bonus = bonus;
        }

        @Override
        long salary() {
            return super.salary() + bonus;
        }
    }

    static class Intern extends Employee {
        Intern(String name, long base) {
            super(name, base);
        }

        @Override
        long salary() {
            return super.salary() / 2;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long total = 0;
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), name = sc.next();
            long base = sc.nextLong();
            Employee e;
            if (kind.equals("M")) e = new Manager(name, base, sc.nextLong());
            else if (kind.equals("I")) e = new Intern(name, base);
            else e = new Employee(name, base);
            System.out.println(e.name + " " + e.salary());
            total += e.salary();
        }
        System.out.println("total " + total);
    }
}
