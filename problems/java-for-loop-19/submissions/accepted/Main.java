import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            StringBuilder line = new StringBuilder(" ".repeat(n - 1 - i));
            long c = 1;
            for (int j = 0; j <= i; j++) {
                if (j > 0) line.append(' ');
                line.append(c % 10);
                c = c * (i - j) / (j + 1);
            }
            System.out.println(line);
        }
    }
}
