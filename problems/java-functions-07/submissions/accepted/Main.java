import java.util.*;

public class Main {
    static int addTen(int x) {
        x += 10;
        return x;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = addTen(a);
        System.out.println(a + " " + b);
    }
}
