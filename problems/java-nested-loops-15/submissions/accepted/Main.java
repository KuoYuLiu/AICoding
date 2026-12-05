import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), found = 0;
        for (int x = 2; found < n; x++) {
            boolean prime = true;
            for (int d = 2; d * d <= x; d++)
                if (x % d == 0) {
                    prime = false;
                    break;
                }
            if (prime) {
                found++;
                if (found % 10 != 1) System.out.print(" ");
                System.out.print(x);
                if (found % 10 == 0 || found == n) System.out.println();
            }
        }
    }
}
