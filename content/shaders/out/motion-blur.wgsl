struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn rot_0( p_1 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S2 : f32 = p_1.x;
    var _S3 : f32 = p_1.y;
    return vec2<f32>(c_0 * _S2 - s_0 * _S3, s_0 * _S2 + c_0 * _S3);
}

fn sdBox3_0( p_2 : vec3<f32>,  b_0 : vec3<f32>) -> f32
{
    var q_2 : vec3<f32> = abs(p_2) - b_0;
    return length(max(q_2, vec3<f32>(0.0f))) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0f);
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn palette_0( t_0 : f32,  a_1 : vec3<f32>,  b_1 : vec3<f32>,  c_1 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_1 + b_1 * cos(vec3<f32>(6.2831854820251465f) * (c_1 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S4 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S4, _S4, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn mbScene_0( p_3 : vec2<f32>,  t_2 : f32) -> vec3<f32>
{
    var _S5 : vec3<f32> = mix(mix(vec3<f32>(0.079999998211860657f, 0.10000000149011612f, 0.15999999642372131f), vec3<f32>(0.15999999642372131f, 0.20000000298023224f, 0.30000001192092896f), vec3<f32>((p_3.y * 0.5f + 0.5f))) + vec3<f32>((0.029999999329447746f * hash21_0(floor(p_3 * vec2<f32>(3.0f))))), vec3<f32>(0.89999997615814209f, 0.85000002384185791f, 0.30000001192092896f), vec3<f32>(smoothstep(0.0099999997764825821f, -0.0099999997764825821f, sdBox3_0(vec3<f32>(rot_0(p_3, t_2 * 3.0f), 0.0f), vec3<f32>(1.1000000238418579f, 0.079999998211860657f, 1.0f)))));
    var i_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S5;
    loop
    {
        if((i_0 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var _S6 : f32 = -0.69999998807907104f + 0.34999999403953552f * fi_0;
        var c_2 : vec2<f32> = vec2<f32>(-2.2000000476837158f + modf1_0(t_2 * (1.2000000476837158f + 0.30000001192092896f * fi_0) + fi_0 * 1.1000000238418579f, 4.4000000953674316f), _S6);
        c_2[i32(1)] = -0.75f + 0.079999998211860657f * fi_0 + 0.0f * _S6;
        var _S7 : vec3<f32> = mix(col_0, rainbow_0(fi_0 * 0.18000000715255737f), vec3<f32>(smoothstep(0.0099999997764825821f, -0.0099999997764825821f, length(p_3 - c_2) - 0.12999999523162842f)));
        i_0 = i_0 + i32(1);
        col_0 = _S7;
    }
    return mix(col_0, vec3<f32>(0.94999998807907104f, 0.30000001192092896f, 0.34999999403953552f), vec3<f32>(smoothstep(0.0099999997764825821f, -0.0099999997764825821f, length(p_3 - vec2<f32>(1.6000000238418579f * cos(t_2 * 1.7000000476837158f), 0.55000001192092896f + 0.20000000298023224f * sin(t_2 * 3.4000000953674316f))) - 0.17000000178813934f)));
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S8 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const _S9 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    var i_1 : i32 = i32(0);
    var sum_0 : vec3<f32> = _S9;
    loop
    {
        if((i_1 < i32(16)))
        {
        }
        else
        {
            break;
        }
        var sum_1 : vec3<f32> = sum_0 + mbScene_0(_S8, time_1 - 0.079999998211860657f + 0.15999999642372131f * f32(i_1) / 15.0f);
        i_1 = i_1 + i32(1);
        sum_0 = sum_1;
    }
    return vec4<f32>(gammaOut_0(sum_0 / vec3<f32>(16.0f)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S10 : f32 = pos_0.x;
    var _S11 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    var _S12 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S10, _S11), u_0.resolution_0, u_0.time_0) );
    return _S12;
}

