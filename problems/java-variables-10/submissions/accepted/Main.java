import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long total = sc.nextLong();
        long days = total / 1440, hours = total % 1440 / 60, minutes = total % 60;
        System.out.println(days + " " + hours + " " + minutes);
    }
}
