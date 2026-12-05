import java.util.*;

public class Main {
    static final int[] VAL = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    static final String[] SYM = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

    static String toRoman(int n) {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < 13; i++)
            while (n >= VAL[i]) {
                s.append(SYM[i]);
                n -= VAL[i];
            }
        return s.toString();
    }

    static int value(char c) {
        int[] v = {1, 5, 10, 50, 100, 500, 1000};
        return v["IVXLCDM".indexOf(c)];
    }

    static int fromRoman(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = value(s.charAt(i));
            if (i + 1 < s.length() && v < value(s.charAt(i + 1))) total -= v;
            else total += v;
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String t = sc.next();
            if (Character.isDigit(t.charAt(0))) System.out.println(toRoman(Integer.parseInt(t)));
            else System.out.println(fromRoman(t));
        }
    }
}
