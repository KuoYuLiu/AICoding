import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            double h = sc.nextDouble(), w = sc.nextDouble();
            int age = sc.nextInt();
            if (age < 18) {
                System.out.println("ask a doctor");
                continue;
            }
            double bmi = w / (h / 100 * h / 100);
            System.out.printf("%.1f%n", bmi);
            if (bmi < 18.5) System.out.println("underweight");
            else if (bmi < 24) System.out.println("normal");
            else if (bmi < 27) System.out.println("overweight");
            else System.out.println("obese");
        }
    }
}
