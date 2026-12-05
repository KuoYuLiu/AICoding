import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), d = sc.nextLong(), n = sc.nextLong();
        long last = a + (n - 1) * d;
        System.out.println(last + " " + (a + last) * n / 2);
    }
}
