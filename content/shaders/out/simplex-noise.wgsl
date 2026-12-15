struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn mod289v2_0( x_0 : vec2<f32>) -> vec2<f32>
{
    return x_0 - floor(x_0 * vec2<f32>(0.0034602077212184668f)) * vec2<f32>(289.0f);
}

fn mod289v3_0( x_1 : vec3<f32>) -> vec3<f32>
{
    return x_1 - floor(x_1 * vec3<f32>(0.0034602077212184668f)) * vec3<f32>(289.0f);
}

fn permute3_0( x_2 : vec3<f32>) -> vec3<f32>
{
    return mod289v3_0((x_2 * vec3<f32>(34.0f) + vec3<f32>(1.0f)) * x_2);
}

fn simplex2_0( v_0 : vec2<f32>) -> f32
{
    var i_0 : vec2<f32> = floor(v_0 + vec2<f32>(dot(v_0, vec2<f32>(0.3660254180431366f, 0.3660254180431366f))));
    var x0_0 : vec2<f32> = v_0 - i_0 + vec2<f32>(dot(i_0, vec2<f32>(0.21132487058639526f, 0.21132487058639526f)));
    var _S1 : f32 = x0_0.x;
    var _S2 : f32 = x0_0.y;
    var i1_0 : vec2<f32>;
    if((_S1 > _S2))
    {
        i1_0 = vec2<f32>(1.0f, 0.0f);
    }
    else
    {
        i1_0 = vec2<f32>(0.0f, 1.0f);
    }
    var _S3 : vec4<f32> = x0_0.xyxy + vec4<f32>(0.21132487058639526f, 0.21132487058639526f, -0.57735025882720947f, -0.57735025882720947f);
    var x12_0 : vec4<f32> = _S3;
    var _S4 : f32 = i1_0.x;
    x12_0[i32(0)] = _S3.x - _S4;
    var _S5 : f32 = i1_0.y;
    x12_0[i32(1)] = x12_0.y - _S5;
    var i_1 : vec2<f32> = mod289v2_0(i_0);
    var _S6 : vec3<f32> = vec3<f32>(0.5f);
    var _S7 : vec3<f32> = max(_S6 - vec3<f32>(dot(x0_0, x0_0), dot(x12_0.xy, x12_0.xy), dot(x12_0.zw, x12_0.zw)), vec3<f32>(0.0f));
    var m_0 : vec3<f32> = _S7 * _S7;
    var x_3 : vec3<f32> = vec3<f32>(2.0f) * fract(permute3_0(permute3_0(vec3<f32>(i_1.y) + vec3<f32>(0.0f, _S5, 1.0f)) + vec3<f32>(i_1.x) + vec3<f32>(0.0f, _S4, 1.0f)) * vec3<f32>(0.024390242993831635f, 0.024390242993831635f, 0.024390242993831635f)) - vec3<f32>(1.0f);
    var h_0 : vec3<f32> = abs(x_3) - _S6;
    var a0_0 : vec3<f32> = x_3 - floor(x_3 + _S6);
    var m_1 : vec3<f32> = m_0 * m_0 * (vec3<f32>(1.7928428649902344f) - vec3<f32>(0.85373473167419434f) * (a0_0 * a0_0 + h_0 * h_0));
    var g_0 : vec3<f32>;
    g_0[i32(0)] = a0_0.x * _S1 + h_0.x * _S2;
    g_0[i32(1)] = a0_0.y * x12_0.x + h_0.y * x12_0.y;
    g_0[i32(2)] = a0_0.z * x12_0.z + h_0.z * x12_0.w;
    return 130.0f * dot(m_1, g_0);
}

fn palette_0( t_0 : f32,  a_0 : vec3<f32>,  b_0 : vec3<f32>,  c_0 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_0 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_0 * vec3<f32>(t_0) + d_0));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var n_0 : f32 = simplex2_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y) * vec2<f32>(2.5f) + vec2<f32>(time_1 * 0.20000000298023224f, time_1 * 0.070000000298023224f)) * 0.5f + 0.5f;
    const _S8 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return vec4<f32>(palette_0(n_0 * 0.89999997615814209f + 0.10000000149011612f, _S8, _S8, vec3<f32>(1.0f, 1.0f, 0.5f), vec3<f32>(0.80000001192092896f, 0.89999997615814209f, 0.30000001192092896f)) * vec3<f32>((0.75f + 0.25f * n_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S9 : f32 = pos_0.x;
    var _S10 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S10 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    var _S11 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S9, _S10), u_0.resolution_0, u_0.time_0) );
    return _S11;
}

