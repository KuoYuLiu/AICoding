import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        a = a + b;
        System.out.println(a + " " + b);
        b = a - b;
        System.out.println(a + " " + b);
        a = a - b;
        System.out.println(a + " " + b);
    }
}
