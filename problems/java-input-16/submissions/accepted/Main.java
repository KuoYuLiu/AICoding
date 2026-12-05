import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            int k = sc.nextInt(), sum = 0;
            for (int j = 0; j < k; j++) sum += sc.nextInt();
            if (k == 0) System.out.println("none");
            else System.out.printf("%.2f%n", (double) sum / k);
        }
    }
}
