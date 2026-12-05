import java.util.*;

public class Main {
    static long power(int b, int e) {
        if (e == 0) return 1;
        return b * power(b, e - 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int b = sc.nextInt(), e = sc.nextInt();
        System.out.println(power(b, e));
    }
}
