import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int t = sc.nextInt();
        System.out.printf("%02d:%02d:%02d%n", t / 3600, t / 60 % 60, t % 60);
    }
}
