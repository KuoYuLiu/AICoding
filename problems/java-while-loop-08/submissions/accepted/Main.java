import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        StringBuilder sb = new StringBuilder(String.valueOf(n));
        while (n >= 10) {
            long s = 0;
            while (n > 0) {
                s += n % 10;
                n /= 10;
            }
            n = s;
            sb.append(' ').append(n);
        }
        System.out.println(sb);
    }
}
