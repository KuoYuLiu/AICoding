import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long m = sc.nextLong();
            int v = sc.nextInt(), a = sc.nextInt(), b = sc.nextInt();
            long price = m;
            if (v == 1 && m >= 1000) price = price * 9 / 10;
            if (a >= 65 || a <= 12) price = Math.max(0, price - 50);
            if (v == 1 && b == 1) price = Math.max(0, price - 100);
            System.out.println(price);
            if (v == 0 && m >= 3000) System.out.println("gift");
        }
    }
}
