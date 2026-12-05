import java.util.*;

public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++)
            if (n % d == 0) return false;
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int x = a; x <= b; x++)
            if (isPrime(x)) sb.append(sb.length() > 0 ? " " : "").append(x);
        System.out.println(sb.length() == 0 ? "none" : sb.toString());
    }
}
