import java.util.*;

public class Main {
    static long gcd(long a, long b) {
        if (b == 0) return a;
        return gcd(b, a % b);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long g = 0;
        for (int i = 0; i < n; i++) g = gcd(g, sc.nextLong());
        System.out.println(g);
    }
}
