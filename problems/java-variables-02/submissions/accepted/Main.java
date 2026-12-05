import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int length = sc.nextInt(), width = sc.nextInt();
        int area = length * width;
        int perimeter = 2 * (length + width);
        System.out.println(area);
        System.out.println(perimeter);
    }
}
