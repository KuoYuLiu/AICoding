import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] a = sc.next().split(":"), b = sc.next().split(":");
        int t1 = Integer.parseInt(a[0]) * 60 + Integer.parseInt(a[1]);
        int t2 = Integer.parseInt(b[0]) * 60 + Integer.parseInt(b[1]);
        int diff = t2 - t1;
        System.out.println(diff / 60 + " hours " + diff % 60 + " minutes");
    }
}
