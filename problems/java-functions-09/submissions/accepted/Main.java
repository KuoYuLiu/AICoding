import java.util.*;

public class Main {
    static int reverseNum(int n) {
        int r = 0;
        while (n > 0) {
            r = r * 10 + n % 10;
            n /= 10;
        }
        return r;
    }

    static boolean isPal(int n) {
        return reverseNum(n) == n;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), count = 0, last = -1;
        for (int x = a; x <= b; x++)
            if (isPal(x)) {
                count++;
                last = x;
            }
        if (count == 0) System.out.println("none");
        else System.out.println(count + "\n" + last);
    }
}
