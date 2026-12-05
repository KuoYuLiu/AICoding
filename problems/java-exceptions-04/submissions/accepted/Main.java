import java.util.*;

public class Main {
    static void checkAge(int age) {
        if (age < 0 || age > 150) throw new IllegalArgumentException("invalid age: " + age);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            int age = sc.nextInt();
            try {
                checkAge(age);
                System.out.println("ok " + age);
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
