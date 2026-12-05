#include <iostream>
using namespace std;

int main() {
    int length, width;
    cin >> length >> width;
    int area = length * width;
    int perimeter = 2 * (length + width);
    cout << area << "\n" << perimeter << "\n";
    return 0;
}
