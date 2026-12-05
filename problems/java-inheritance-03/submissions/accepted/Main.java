import java.util.*;

public class Main {
    static class Person {
        String name;
        int age;

        Person(String name, int age) {
            this.name = name;
            this.age = age;
        }

        String introduce() {
            return "I am " + name + ", " + age + " years old.";
        }
    }

    static class Student extends Person {
        String school;

        Student(String name, int age, String school) {
            super(name, age);
            this.school = school;
        }

        @Override
        String introduce() {
            return super.introduce() + " I study at " + school + ".";
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), name = sc.next();
            int age = sc.nextInt();
            Person p;
            if (kind.equals("S")) p = new Student(name, age, sc.next());
            else p = new Person(name, age);
            System.out.println(p.introduce());
        }
    }
}
