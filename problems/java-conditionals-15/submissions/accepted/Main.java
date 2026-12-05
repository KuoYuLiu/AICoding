import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int total = sc.nextInt() * 50 + sc.nextInt() * 10 + sc.nextInt() * 5 + sc.nextInt();
        if (total < 25) {
            System.out.println("need " + (25 - total));
        } else {
            int ch = total - 25;
            System.out.println("change " + ch);
            System.out.println(ch / 10 + " " + ch % 10 / 5 + " " + ch % 5);
        }
    }
}
