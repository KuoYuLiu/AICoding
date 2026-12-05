import java.util.*;

public class Main {
    static boolean isLeap(int y) {
        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long t = sc.nextLong();
        long days = t / 86400, rest = t % 86400;
        int year = 1970;
        while (days >= (isLeap(year) ? 366 : 365)) {
            days -= isLeap(year) ? 366 : 365;
            year++;
        }
        int[] md = {31, isLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
        int month = 0;
        while (days >= md[month]) days -= md[month++];
        System.out.printf("%d-%02d-%02d %02d:%02d:%02d%n", year, month + 1, days + 1, rest / 3600, rest / 60 % 60, rest % 60);
    }
}
