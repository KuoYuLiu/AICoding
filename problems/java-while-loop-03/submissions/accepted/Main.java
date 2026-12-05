import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong(), r = 0;
        while (n > 0) {
            r = r * 10 + n % 10;
            n /= 10;
        }
        System.out.println(r);
    }
}
