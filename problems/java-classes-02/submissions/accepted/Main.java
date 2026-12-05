import java.util.*;

public class Main {
    static class Student {
        String name;
        int score;

        Student(String name, int score) {
            this.name = name;
            this.score = score;
        }

        boolean isPass() {
            return score >= 60;
        }

        String describe() {
            return name + " " + score + (isPass() ? " pass" : " fail");
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), passed = 0;
        for (int i = 0; i < n; i++) {
            Student s = new Student(sc.next(), sc.nextInt());
            System.out.println(s.describe());
            if (s.isPass()) passed++;
        }
        System.out.println(passed);
    }
}
