import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] data = {10, 20, 30, 40, 50};
        int q = sc.nextInt();
        for (int k = 0; k < q; k++) {
            String cmd = sc.next();
            try {
                if (cmd.equals("div")) {
                    int a = sc.nextInt(), b = sc.nextInt();
                    System.out.println(a / b);
                } else if (cmd.equals("get")) {
                    int i = sc.nextInt();
                    System.out.println(data[i]);
                } else {
                    System.out.println(Integer.parseInt(sc.next()));
                }
            } catch (ArithmeticException e) {
                System.out.println("divide by zero");
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println("bad index");
            } catch (NumberFormatException e) {
                System.out.println("bad number");
            }
        }
    }
}
