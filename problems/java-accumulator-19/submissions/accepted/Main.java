import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), count = 0;
        long sum = 0;
        for (int n = a; n <= b; n++) {
            if (n < 2) continue;
            boolean prime = true;
            for (int d = 2; d * d <= n; d++) {
                if (n % d == 0) {
                    prime = false;
                    break;
                }
            }
            if (prime) {
                count++;
                sum += n;
            }
        }
        System.out.println(count + " " + sum);
    }
}
