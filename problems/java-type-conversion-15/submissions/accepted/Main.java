import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        int b1 = sc.nextInt(), b2 = sc.nextInt();
        long v = Long.parseLong(s, b1);
        System.out.println(Long.toString(v, b2).toUpperCase());
    }
}
