import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        System.out.println((a % 2 == 0) != (b % 2 == 0) ? "yes" : "no");
        System.out.println(a ^ b);
    }
}
