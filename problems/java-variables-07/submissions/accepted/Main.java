import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        double b = sc.nextDouble();
        char c = sc.next().charAt(0);
        String s = sc.next();
        System.out.println(a + 1);
        System.out.printf("%.1f%n", b * 2);
        System.out.println((char) (c + 1));
        System.out.println(s.length());
    }
}
