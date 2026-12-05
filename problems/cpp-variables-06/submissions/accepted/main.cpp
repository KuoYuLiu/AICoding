#include <iostream>
using namespace std;

int main() {
    int price, paid;
    cin >> price >> paid;
    int change = paid - price, left = change;
    int c100 = left / 100; left %= 100;
    int c50 = left / 50; left %= 50;
    int c10 = left / 10; left %= 10;
    int c5 = left / 5; left %= 5;
    cout << change << " " << c100 << " " << c50 << " " << c10 << " " << c5 << " " << left << "\n";
    return 0;
}
