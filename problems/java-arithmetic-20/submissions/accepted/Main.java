import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double P = sc.nextDouble(), r = sc.nextDouble();
        int n = sc.nextInt();
        double i = r / 1200, pay = r == 0 ? P / n : P * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1);
        double interest1 = P * i;
        System.out.printf("%.2f%n%.2f%n%.2f%n%.2f%n", pay, pay * n - P, interest1, pay - interest1);
    }
}
