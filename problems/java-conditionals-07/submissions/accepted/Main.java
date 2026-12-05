import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt(), far = sc.nextInt();
        int fee;
        if (m >= 1000) fee = 0;
        else if (m >= 500) fee = 60;
        else fee = 100;
        if (far == 1) fee += 50;
        System.out.println(fee + " " + (m + fee));
    }
}
