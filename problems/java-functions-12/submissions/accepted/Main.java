import java.util.*;

public class Main {
    static String say(int d) {
        String[] names = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"};
        return names[d];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < s.length(); i++) out.append(i > 0 ? "-" : "").append(say(s.charAt(i) - '0'));
        System.out.println(out);
    }
}
