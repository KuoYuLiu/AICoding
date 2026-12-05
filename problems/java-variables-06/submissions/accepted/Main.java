import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int price = sc.nextInt(), paid = sc.nextInt();
        int change = paid - price, left = change;
        int c100 = left / 100; left %= 100;
        int c50 = left / 50; left %= 50;
        int c10 = left / 10; left %= 10;
        int c5 = left / 5; left %= 5;
        System.out.println(change + " " + c100 + " " + c50 + " " + c10 + " " + c5 + " " + left);
    }
}
