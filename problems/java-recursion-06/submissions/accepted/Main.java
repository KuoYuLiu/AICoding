import java.util.*;

public class Main {
    static int digitSum(long n) {
        if (n == 0) return 0;
        return (int) (n % 10) + digitSum(n / 10);
    }

    static int digitRoot(long n) {
        if (n < 10) return (int) n;
        return digitRoot(digitSum(n));
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        System.out.println(digitSum(n));
        System.out.println(digitRoot(n));
    }
}
