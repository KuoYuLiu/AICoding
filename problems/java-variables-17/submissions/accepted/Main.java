import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long a = 1, b = 1, sum = 1;
        for (int i = 2; i <= n; i++) {
            sum += b;
            long t = a + b;
            a = b;
            b = t;
        }
        System.out.println(a + " " + sum);
    }
}
