import java.util.*;

public class Main {
    static boolean isSquare(long x) {
        if (x < 0) return false;
        long r = (long) Math.sqrt((double) x);
        while (r * r > x) r--;
        while ((r + 1) * (r + 1) <= x) r++;
        return r * r == x;
    }

    static boolean isFib(long n) {
        return isSquare(5 * n * n + 4) || isSquare(5 * n * n - 4);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) System.out.println(isFib(sc.nextLong()) ? "yes" : "no");
    }
}
