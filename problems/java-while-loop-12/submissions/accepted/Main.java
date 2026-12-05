import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        StringBuilder bin = new StringBuilder();
        int ones = 0;
        if (n == 0) bin.append('0');
        while (n > 0) {
            bin.insert(0, n % 2);
            ones += n % 2;
            n /= 2;
        }
        System.out.println(bin);
        System.out.println(ones);
    }
}
