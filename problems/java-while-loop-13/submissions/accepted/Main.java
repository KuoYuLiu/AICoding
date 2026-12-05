import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong(), r1 = sc.nextLong(), r2 = sc.nextLong();
        int years = 0;
        while (a <= b && years < 1000) {
            a = a * (100 + r1) / 100;
            b = b * (100 + r2) / 100;
            years++;
        }
        System.out.println(a <= b ? "never" : years + " " + a + " " + b);
    }
}
