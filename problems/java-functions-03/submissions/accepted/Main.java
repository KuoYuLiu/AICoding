import java.util.*;

public class Main {
    static void line(int n, char c) {
        for (int i = 0; i < n; i++) System.out.print(c);
        System.out.println();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        char c = sc.next().charAt(0);
        line(n, c);
        System.out.println("Title");
        line(n, c);
    }
}
