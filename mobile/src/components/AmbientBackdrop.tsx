import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

type Props = {
  intensity?: 'soft' | 'rich';
};

export function AmbientBackdrop({ intensity = 'soft' }: Props) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={
          intensity === 'rich'
            ? ['#2A22182E', '#11121718', '#090A0D00']
            : ['#201B1422', '#10111612', '#090A0D00']
        }
        locations={[0, 0.45, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.92, y: 0.85 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.topGlow} />
      <View style={styles.sideGlow} />
    </View>
  );
}

const styles = StyleSheet.create({
  topGlow: {
    position: 'absolute',
    top: -160,
    right: -125,
    width: 310,
    height: 310,
    borderRadius: 155,
    backgroundColor: '#D7C3A00D',
  },
  sideGlow: {
    position: 'absolute',
    top: 330,
    left: -180,
    width: 330,
    height: 330,
    borderRadius: 165,
    backgroundColor: '#A7ADB80A',
  },
});
