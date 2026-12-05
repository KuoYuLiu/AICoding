import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        String[] ones = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
                         "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
                         "seventeen", "eighteen", "nineteen"};
        String[] tens = {"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"};
        if (n == 0) {
            System.out.println("zero");
            return;
        }
        StringBuilder out = new StringBuilder();
        if (n >= 1000) out.append(ones[n / 1000]).append(" thousand");
        int h = n / 100 % 10, r = n % 100;
        if (h > 0) out.append(out.length() == 0 ? "" : " ").append(ones[h]).append(" hundred");
        if (r > 0) {
            String part;
            if (r < 20) part = ones[r];
            else part = tens[r / 10] + (r % 10 > 0 ? "-" + ones[r % 10] : "");
            out.append(out.length() == 0 ? "" : " ").append(part);
        }
        System.out.println(out);
    }
}
