import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        int steps = 0;
        StringBuilder sb = new StringBuilder(String.valueOf(n));
        while (n != 1) {
            n = n % 2 == 0 ? n / 2 : 3 * n + 1;
            sb.append(' ').append(n);
            steps++;
        }
        System.out.println(sb);
        System.out.println(steps);
    }
}
