import java.util.*;

public class Main {
    static long parseOne(String token, int pos) {
        try {
            return Integer.parseInt(token);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("error at position " + pos + ": " + token);
        }
    }

    static long sumAll(String[] tokens) {
        long sum = 0;
        for (int i = 0; i < tokens.length; i++) sum += parseOne(tokens[i], i + 1);
        return sum;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] tokens = sc.nextLine().trim().split("\\s+");
        try {
            System.out.println(sumAll(tokens));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
