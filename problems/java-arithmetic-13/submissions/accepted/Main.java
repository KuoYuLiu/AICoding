import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong(), m = sc.nextLong();
        long result = 1 % m, base = a % m;
        while (b > 0) {
            if (b % 2 == 1) result = result * base % m;
            base = base * base % m;
            b /= 2;
        }
        System.out.println(result);
    }
}
