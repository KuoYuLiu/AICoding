import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int h = n / 2;
        for (int i = -h; i <= h; i++) {
            int k = h - Math.abs(i);
            for (int j = 0; j < k; j++) System.out.print(" ");
            for (int j = 0; j < n - 2 * k; j++) System.out.print("*");
            System.out.println();
        }
    }
}
